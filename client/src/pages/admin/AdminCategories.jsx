import { useEffect, useMemo, useState } from "react";

import {
  createCategory,
  updateCategory,
  deleteCategory,
} from "../../api/categoryApi";

import { uploadImage } from "../../api/uploadApi";
import { useCategoryStore } from "../../store/categoryStore";
import { sanitizeSeoHtml } from "../../utils/sanitizeSeoHtml";

import SeoEditor from "./components/SeoEditor";
import {
  getCategoryChildren,
  getCategoryParentId,
  getMainCategories,
} from "./utils/categoryHelpers";

export default function AdminCategories() {
  const {
    categories,
    fetchCategories,
    updateCategory: updateCategoryStore,
    addCategory,
    removeCategory,
    loading,
  } = useCategoryStore();


  // =====================================================
  // СОЗДАНИЕ
  // =====================================================

  const [name, setName] = useState("");
  const [parentId, setParentId] = useState("");
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [seoText, setSeoText] = useState("");
  const [creating, setCreating] = useState(false);


  // =====================================================
  // РЕДАКТИРОВАНИЕ
  // =====================================================

  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState("");
  const [editingSeoText, setEditingSeoText] = useState("");
  const [editingImage, setEditingImage] = useState(null);
  const [editingPreview, setEditingPreview] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  // Освобождаем временные URL превью после замены файла или размонтирования.
  useEffect(() => {
    return () => {
      if (imagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  useEffect(() => {
    return () => {
      if (editingPreview.startsWith("blob:")) {
        URL.revokeObjectURL(editingPreview);
      }
    };
  }, [editingPreview]);



  // =====================================================
  // ОТКРЫТЫЕ ГЛАВНЫЕ КАТЕГОРИИ
  // =====================================================

  const [openCategories, setOpenCategories] =
    useState({});


  // =====================================================
  // ЗАГРУЗКА
  // =====================================================

  useEffect(() => {
    fetchCategories(true);
  }, [fetchCategories]);


  // =====================================================
  // ГЛАВНЫЕ КАТЕГОРИИ
  // =====================================================

  const mainCategories = useMemo(
    () => getMainCategories(categories),
    [categories]
  );


  // =====================================================
  // ПОДКАТЕГОРИИ
  // =====================================================

  const getChildren = (parentId) =>
    getCategoryChildren(categories, parentId);


  // =====================================================
  // ОТКРЫТЬ / ЗАКРЫТЬ
  // =====================================================

  const toggleCategory = (id) => {
    setOpenCategories((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };


  // =====================================================
  // ВЫБОР КАРТИНКИ ПРИ СОЗДАНИИ
  // =====================================================

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setImage(file);

    setImagePreview(
      URL.createObjectURL(file)
    );
  };


  // =====================================================
  // СОЗДАНИЕ КАТЕГОРИИ
  // =====================================================

  const handleCreate = async (e) => {
    e.preventDefault();

    const categoryName = name.trim();

    if (!categoryName) {
      alert("Введите название");
      return;
    }

    setCreating(true);

    try {
      let imageUrl = "";

      // -------------------------------------------------
      // Загрузка изображения
      // -------------------------------------------------

      if (image) {
        const response =
          await uploadImage(image);

        imageUrl = response.data.url;
      }


      // -------------------------------------------------
      // Создание категории
      // -------------------------------------------------

      const { data } =
        await createCategory({
          name: categoryName,
          image: imageUrl,
          parent: parentId || null,
          seoText: sanitizeSeoHtml(seoText),
        });


      addCategory(data);


      // -------------------------------------------------
      // Сброс формы
      // -------------------------------------------------

      setName("");
      setParentId("");
      setImage(null);
      setImagePreview("");
      setSeoText("");


      const input =
        document.getElementById(
          "category-image"
        );

      if (input) {
        input.value = "";
      }


      // -------------------------------------------------
      // Открываем родителя
      // -------------------------------------------------

      if (parentId) {
        setOpenCategories((prev) => ({
          ...prev,
          [parentId]: true,
        }));
      }

    } catch (error) {
      console.error(
        "Ошибка создания категории:",
        error
      );

      alert(
        error?.response?.data?.message ||
          "Не удалось создать категорию"
      );

    } finally {
      setCreating(false);
    }
  };


  // =====================================================
  // НАЧАТЬ РЕДАКТИРОВАНИЕ
  // =====================================================

  const handleEditStart = (category) => {
    setEditingId(category._id);

    setEditingName(
      category.name || ""
    );

    setEditingSeoText(
      category.seoText || ""
    );

    setEditingImage(null);

    setEditingPreview(
      category.image || ""
    );
  };


  // =====================================================
  // ОТМЕНА
  // =====================================================

  const handleEditCancel = () => {
    setEditingId(null);
    setEditingName("");
    setEditingSeoText("");
    setEditingImage(null);
    setEditingPreview("");
  };


  // =====================================================
  // НОВАЯ КАРТИНКА
  // =====================================================

  const handleEditImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setEditingImage(file);

    setEditingPreview(
      URL.createObjectURL(file)
    );
  };


  // =====================================================
  // СОХРАНЕНИЕ
  // =====================================================

  const handleEditSave = async (id) => {
    const cleanName =
      editingName.trim();

    if (!cleanName) {
      alert("Введите название");
      return;
    }

    setSavingEdit(true);

    try {
      let imageUrl =
        editingPreview;


      // -------------------------------------------------
      // Новое изображение
      // -------------------------------------------------

      if (editingImage) {
        const response =
          await uploadImage(
            editingImage
          );

        imageUrl =
          response.data.url;
      }


      // -------------------------------------------------
      // Категория
      // -------------------------------------------------

      const category =
        categories.find(
          (item) =>
            String(item._id) ===
            String(id)
        );

      if (!category) {
        throw new Error(
          "Категория не найдена в списке"
        );
      }


      // -------------------------------------------------
      // Родитель
      // -------------------------------------------------

      const parentId =
        category.parent?._id ||
        category.parent ||
        null;


      // -------------------------------------------------
      // Сохраняем
      // -------------------------------------------------

      const { data } =
        await updateCategory(
          id,
          {
            name: cleanName,
            image: imageUrl,
            parent: parentId,
            seoText: sanitizeSeoHtml(editingSeoText),
          }
        );


      // -------------------------------------------------
      // Обновляем store
      // -------------------------------------------------

      updateCategoryStore(data);


      // -------------------------------------------------
      // Родителя оставляем открытым
      // -------------------------------------------------

      if (parentId) {
        setOpenCategories(
          (prev) => ({
            ...prev,
            [parentId]: true,
          })
        );
      }


      handleEditCancel();

    } catch (error) {
      console.error(
        "Ошибка изменения категории:",
        error
      );

      alert(
        error?.response?.data?.message ||
          error?.message ||
          "Не удалось изменить категорию"
      );

    } finally {
      setSavingEdit(false);
    }
  };


  // =====================================================
  // УДАЛЕНИЕ
  // =====================================================

  const handleDelete = async (
    id,
    categoryName
  ) => {
    const children =
      getChildren(id);

    if (children.length > 0) {
      alert(
        `Нельзя удалить "${categoryName}", пока у неё есть ${children.length} подкатегорий. Сначала удалите подкатегории.`
      );

      return;
    }


    const confirmed =
      window.confirm(
        `Удалить "${categoryName}"?`
      );

    if (!confirmed) return;


    try {
      await deleteCategory(id);

      removeCategory(id);

    } catch (error) {
      console.error(
        "Ошибка удаления:",
        error
      );

      alert(
        error?.response?.data?.message ||
          "Не удалось удалить категорию"
      );
    }
  };


  // =====================================================
  // JSX
  // =====================================================

  return (
    <div className="space-y-6">

      {/* =================================================
          HEADER
      ================================================= */}

      <div>
        <h2
          className="
            text-2xl
            font-bold
            text-gray-900
          "
        >
          Категории
        </h2>

        <p
          className="
            mt-1
            text-sm
            text-gray-500
          "
        >
          Управление главными категориями,
          подкатегориями и информационными
          текстами
        </p>
      </div>


      {/* =================================================
          СОЗДАНИЕ
      ================================================= */}

      <section
        className="
          overflow-hidden
          rounded-2xl
          border
          border-gray-200
          bg-white
          shadow-sm
        "
      >

        <div
          className="
            border-b
            border-gray-100
            px-6
            py-5
          "
        >
          <h3
            className="
              text-lg
              font-semibold
              text-gray-900
            "
          >
            Добавить категорию
          </h3>

          <p
            className="
              mt-1
              text-sm
              text-gray-500
            "
          >
            Здесь можно сразу добавить название,
            изображение и большой информационный
            текст.
          </p>
        </div>


        <form
          onSubmit={handleCreate}
          className="space-y-6 p-6"
        >

          {/* ТИП */}

          <div>
            <label
              htmlFor="type"
              className="
                mb-2
                block
                text-sm
                font-medium
                text-gray-700
              "
            >
              Тип категории
            </label>

            <select
              id="type"
              name="type"
              value={parentId}
              onChange={(e) =>
                setParentId(
                  e.target.value
                )
              }
              className="
                h-12
                w-full
                rounded-xl
                border
                border-gray-200
                bg-gray-50
                px-4
                outline-none
                focus:border-blue-500
                focus:bg-white
                focus:ring-4
                focus:ring-blue-500/10
              "
            >

              <option value="">
                Главная категория
              </option>

              {mainCategories.map(
                (category) => (
                  <option
                    key={category._id}
                    value={category._id}
                  >
                    ↳ Подкатегория:{" "}
                    {category.name}
                  </option>
                )
              )}

            </select>
          </div>


          {/* НАЗВАНИЕ */}

          <div>
            <label
              htmlFor="name"
              className="
                mb-2
                block
                text-sm
                font-medium
                text-gray-700
              "
            >
              Название
            </label>

            <input
              id="name"
              name="name"
              type="text"
              value={name}
              onChange={(e) =>
                setName(
                  e.target.value
                )
              }
              autoComplete="off"
              maxLength={100}
              placeholder={
                parentId
                  ? "Например: Телефоны"
                  : "Например: Электроника"
              }
              className="
                h-12
                w-full
                rounded-xl
                border
                border-gray-200
                bg-gray-50
                px-4
                outline-none
                focus:border-blue-500
                focus:bg-white
                focus:ring-4
                focus:ring-blue-500/10
              "
            />
          </div>


          {/* ИЗОБРАЖЕНИЕ */}

          <div>
            <label
              htmlFor="category-image"
              className="
                mb-2
                block
                text-sm
                font-medium
                text-gray-700
              "
            >
              {parentId
                ? "Изображение подкатегории"
                : "Изображение главной категории"}
            </label>

            <input
              id="category-image"
              type="file"
              accept="image/*"
              onChange={
                handleImageChange
              }
              className="
                block
                w-full
                text-sm
              "
            />

            {imagePreview && (
              <div className="mt-4">
                <img
                  src={imagePreview}
                  alt=""
                  className="
                    h-28
                    w-48
                    rounded-xl
                    border
                    border-gray-200
                    object-cover
                  "
                />
              </div>
            )}
          </div>


          {/* SEO */}

          <SeoEditor
            value={seoText}
            onChange={setSeoText}
            isCreate
          />


          {/* КНОПКА */}

          <div className="pt-2">

            <button
              type="submit"
              disabled={creating}
              className="
                h-12
                rounded-xl
                bg-blue-600
                px-6
                font-semibold
                text-white
                transition
                hover:bg-blue-700
                disabled:bg-gray-300
              "
            >
              {creating
                ? "Добавление..."
                : parentId
                  ? "Добавить подкатегорию"
                  : "Добавить главную категорию"}
            </button>

          </div>

        </form>
      </section>


      {/* =================================================
          СПИСОК
      ================================================= */}

      <section
        className="
          overflow-hidden
          rounded-2xl
          border
          border-gray-200
          bg-white
          shadow-sm
        "
      >

        {/* HEADER */}

        <div
          className="
            border-b
            border-gray-100
            p-5
          "
        >
          <h3
            className="
              text-lg
              font-semibold
              text-gray-900
            "
          >
            Структура категорий
          </h3>

          <p
            className="
              mt-1
              text-sm
              text-gray-500
            "
          >
            Главных категорий:{" "}
            <b>{mainCategories.length}</b>
            {" · "}
            Всего категорий:{" "}
            <b>{categories.length}</b>
          </p>
        </div>


        {/* LOADING */}

        {loading ? (
          <div
            className="
              p-8
              text-center
              text-gray-500
            "
          >
            Загрузка...
          </div>

        ) : mainCategories.length === 0 ? (
          <div
            className="
              p-8
              text-center
              text-gray-500
            "
          >
            Категорий пока нет
          </div>

        ) : (

          <div className="space-y-3 p-2 sm:p-4">

            {mainCategories.map(
              (parent) => {
                const children =
                  getChildren(
                    parent._id
                  );

                const isOpen =
                  openCategories[
                    parent._id
                  ];

                const isEditing =
                  editingId ===
                  parent._id;

                return (
                  <div
                    key={parent._id}
                    className="
  min-w-0
  overflow-hidden
  rounded-2xl
  border border-gray-200
  bg-white
"
                  >

                    {/* =================================================
                        MAIN CATEGORY
                    ================================================= */}

                    <div
                      className={
                        isEditing
                          ? "bg-white"
                          : "bg-gray-50"
                      }
                    >

                      {/* ОСНОВНАЯ СТРОКА */}

                      <div
  className="
    flex flex-wrap items-center gap-3
    p-3 sm:p-4
  "
>

                        {/* IMAGE */}

                        {parent.image ? (
                          <img
                            src={parent.image}
                            alt={parent.name}
                            className="
  h-14 w-16
  shrink-0
  rounded-xl
  border border-gray-200
  object-cover
  sm:h-16 sm:w-20
"
                          />
                        ) : (
                          <div
                            className="
  flex h-14 w-16
  shrink-0
  items-center justify-center
  rounded-xl
  bg-blue-100
  text-xl font-bold text-blue-600
  sm:h-16 sm:w-20
"
                          >
                            {parent.name
                              .charAt(0)
                              .toUpperCase()}
                          </div>
                        )}


                        {/* NAME */}

                        <div
                          className="
                            min-w-0
                            flex-1
                          "
                        >

                          {!isEditing ? (
                            <>

                              <div
                                className="
                                  flex
                                  flex-wrap
                                  items-center
                                  gap-2
                                "
                              >

                                <span
                                  className="
  wrap-break-word
  text-base font-bold text-gray-900
  sm:text-lg
"
                                >
                                  {parent.name}
                                </span>

                                <span
                                  className="
                                    rounded-md
                                    bg-blue-100
                                    px-2
                                    py-1
                                    text-[10px]
                                    font-bold
                                    text-blue-700
                                  "
                                >
                                  ГЛАВНАЯ
                                </span>

                                {parent.seoText?.trim() && (
                                  <span
                                    className="
                                      rounded-md
                                      bg-green-100
                                      px-2
                                      py-1
                                      text-[10px]
                                      font-bold
                                      text-green-700
                                    "
                                  >
                                    SEO-ТЕКСТ
                                  </span>
                                )}

                              </div>

                              <div
                                className="
                                  mt-1
                                  text-xs
                                  text-gray-400
                                "
                              >
                                Подкатегорий:{" "}
                                {children.length}
                              </div>

                            </>
                          ) : (
                            <span
                              className="
                                text-sm
                                font-medium
                                text-gray-500
                              "
                            >
                              Редактирование
                              категории
                            </span>
                          )}

                        </div>


                        {/* BUTTONS */}

                        {isEditing ? (

                          <div className="flex w-full flex-wrap gap-2 sm:w-auto sm:shrink-0">

                            <button
                              type="button"
                              disabled={
                                savingEdit
                              }
                              onClick={() =>
                                handleEditSave(
                                  parent._id
                                )
                              }
                              className="
  min-h-10 flex-1
  rounded-xl
  bg-green-600
  px-3 py-2
  text-sm font-medium text-white
  transition hover:bg-green-700
  disabled:opacity-50
  sm:flex-none sm:px-4
"
                            >
                              {savingEdit
                                ? "..."
                                : "Сохранить"}
                            </button>

                            <button
                              type="button"
                              disabled={
                                savingEdit
                              }
                              onClick={
                                handleEditCancel
                              }
                              className="
  min-h-10 flex-1
  rounded-xl
  bg-gray-100
  px-3 py-2
  text-sm font-medium text-gray-700
  transition hover:bg-gray-200
  disabled:opacity-50
  sm:flex-none sm:px-4
"
                            >
                              Отмена
                            </button>

                          </div>

                        ) : (

                          <div
  className="
    flex w-full flex-wrap
    gap-2
    sm:w-auto sm:shrink-0
  "
>

                            {children.length > 0 && (
                              <button
                                type="button"
                                onClick={() =>
                                  toggleCategory(
                                    parent._id
                                  )
                                }
                                className="
  flex h-10 w-10 shrink-0
  items-center justify-center
  rounded-xl
  border border-gray-200
  bg-white
  text-gray-500
  transition
  hover:border-blue-300
  hover:text-blue-600
"
                              >
                                <span
                                  className={`
                                    text-xl
                                    transition-transform
                                    ${
                                      isOpen
                                        ? "rotate-90"
                                        : ""
                                    }
                                  `}
                                >
                                  ›
                                </span>
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() =>
                                handleEditStart(
                                  parent
                                )
                              }
                              className="
  min-h-10 flex-1
  rounded-xl
  bg-blue-50
  px-3 py-2
  text-center text-sm font-medium text-blue-600
  transition hover:bg-blue-100
  sm:flex-none
"
                            >
                              Изменить
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                handleDelete(
                                  parent._id,
                                  parent.name
                                )
                              }
                              className="
  min-h-10 flex-1
  rounded-xl
  bg-red-50
  px-3 py-2
  text-center text-sm font-medium text-red-600
  transition hover:bg-red-100
  sm:flex-none
"
                            >
                              Удалить
                            </button>

                          </div>

                        )}

                      </div>


                      {/* =================================================
                          РЕДАКТИРОВАНИЕ MAIN
                      ================================================= */}

                      {isEditing && (
                       <div
  className="
    space-y-5
    border-t border-gray-100
    bg-white
    p-3
    sm:px-5 sm:pb-5 sm:pt-4
  "
>

                          {/* NAME */}

                          <div>
                            <label
                              className="
                                mb-2
                                block
                                text-sm
                                font-semibold
                                text-gray-800
                              "
                            >
                              Название категории
                            </label>

                            <input
                              value={
                                editingName
                              }
                              onChange={(e) =>
                                setEditingName(
                                  e.target.value
                                )
                              }
                              autoFocus
                              className="
                                h-11
                                w-full
                                rounded-xl
                                border
                                border-gray-200
                                bg-gray-50
                                px-4
                                outline-none
                                focus:border-blue-500
                                focus:bg-white
                                focus:ring-4
                                focus:ring-blue-500/10
                              "
                            />
                          </div>


                          {/* IMAGE */}

                          <div>
                            <label
                              className="
                                mb-2
                                block
                                text-sm
                                font-semibold
                                text-gray-800
                              "
                            >
                              Изображение
                            </label>

                            <input
                              type="file"
                              accept="image/*"
                              onChange={
                                handleEditImageChange
                              }
                              className="
                                block
                                w-full
                                text-sm
                              "
                            />

                            {editingPreview && (
                              <img
                                src={
                                  editingPreview
                                }
                                alt=""
                                className="
                                  mt-3
                                  h-28
                                  w-48
                                  rounded-xl
                                  border
                                  border-gray-200
                                  object-cover
                                "
                              />
                            )}
                          </div>


                          {/* SEO */}

                          <SeoEditor
                            value={
                              editingSeoText
                            }
                            onChange={
                              setEditingSeoText
                            }
                          />

                        </div>
                      )}

                    </div>


                    {/* =================================================
                        CHILDREN
                    ================================================= */}

                    {isOpen &&
                      children.length > 0 && (
                        <div
                          className="
                            border-t
                            border-gray-200
                            bg-white
                          "
                        >

                          {children.map(
                            (child) => {

                              const isChildEditing =
                                editingId ===
                                child._id;

                              return (
                                <div
                                  key={
                                    child._id
                                  }
                                  className="
                                    border-b
                                    border-gray-100
                                    last:border-b-0
                                  "
                                >

                                  {/* CHILD ROW */}

                                 <div
  className="
    flex flex-wrap items-center
    gap-3
    px-3 py-3
    sm:flex-nowrap sm:gap-4 sm:px-5
  "
>

                                    {/* ARROW */}

                                    <div
                                      className="
  hidden
  w-8 shrink-0
  text-center text-lg text-gray-300
  sm:block
"
                                    >
                                      ↳
                                    </div>


                                    {/* IMAGE */}

                                    {child.image ? (
                                      <img
                                        src={
                                          child.image
                                        }
                                        alt={
                                          child.name
                                        }
                                        className="
  h-11 w-14
  shrink-0
  rounded-lg
  border border-gray-200
  object-cover
  sm:h-12 sm:w-16
"
                                      />
                                    ) : (
                                      <div
                                        className="
  flex h-11 w-14
  shrink-0
  items-center justify-center
  rounded-lg
  bg-gray-100
  text-lg font-bold text-gray-500
  sm:h-12 sm:w-16
"
                                      >
                                        {child.name
                                          .charAt(
                                            0
                                          )
                                          .toUpperCase()}
                                      </div>
                                    )}


                                    {/* NAME */}

                                    <div className="min-w-0 flex-1">

                                      {!isChildEditing ? (
                                        <div
                                          className="
                                            flex
                                            flex-wrap
                                            items-center
                                            gap-2
                                          "
                                        >

                                          <span
                                            className="
  wrap-break-word
  text-sm font-semibold text-gray-800
  sm:text-base
"
                                          >
                                            {
                                              child.name
                                            }
                                          </span>

                                          <span
                                            className="
                                              rounded-md
                                              bg-gray-100
                                              px-2
                                              py-1
                                              text-[10px]
                                              text-gray-500
                                            "
                                          >
                                            ПОДКАТЕГОРИЯ
                                          </span>

                                          {child.seoText?.trim() && (
                                            <span
                                              className="
                                                rounded-md
                                                bg-green-100
                                                px-2
                                                py-1
                                                text-[10px]
                                                font-bold
                                                text-green-700
                                              "
                                            >
                                              SEO-ТЕКСТ
                                            </span>
                                          )}

                                        </div>
                                      ) : (
                                        <span
                                          className="
                                            text-sm
                                            font-medium
                                            text-gray-500
                                          "
                                        >
                                          Редактирование
                                          подкатегории
                                        </span>
                                      )}

                                    </div>


                                    {/* BUTTONS */}

                                    <div
  className="
    flex w-full flex-wrap
    gap-2
    sm:w-auto sm:shrink-0
  "
>

                                      {!isChildEditing ? (
                                        <>

                                          <button
                                            type="button"
                                            onClick={() =>
                                              handleEditStart(
                                                child
                                              )
                                            }
                                            className="
                                              rounded-xl
                                              bg-blue-50
                                              px-3
                                              py-2
                                              text-sm
                                              font-medium
                                              text-blue-600
                                              min-h-10 flex-1 text-center sm:flex-none
                                            "
                                          >
                                            Изменить
                                          </button>

                                          <button
                                            type="button"
                                            onClick={() =>
                                              handleDelete(
                                                child._id,
                                                child.name
                                              )
                                            }
                                            className="
                                              rounded-xl
                                              bg-red-50
                                              px-3
                                              py-2
                                              text-sm
                                              font-medium
                                              text-red-600
                                              min-h-10 flex-1 text-center sm:flex-none
                                            "
                                          >
                                            Удалить
                                          </button>

                                        </>
                                      ) : (
                                        <>

                                          <button
                                            type="button"
                                            disabled={
                                              savingEdit
                                            }
                                            onClick={() =>
                                              handleEditSave(
                                                child._id
                                              )
                                            }
                                            className="
  min-h-10 flex-1
  rounded-xl
  bg-green-600
  px-3 py-2
  text-sm font-medium text-white
  transition hover:bg-green-700
  disabled:opacity-50
  sm:flex-none sm:px-4
"
                                          >
                                            {savingEdit
                                              ? "..."
                                              : "Сохранить"}
                                          </button>

                                          <button
                                            type="button"
                                            disabled={
                                              savingEdit
                                            }
                                            onClick={
                                              handleEditCancel
                                            }
                                            className="
  min-h-10 flex-1
  rounded-xl
  bg-gray-100
  px-3 py-2
  text-sm font-medium text-gray-700
  transition hover:bg-gray-200
  disabled:opacity-50
  sm:flex-none sm:px-4
"
                                          >
                                            Отмена
                                          </button>

                                        </>
                                      )}

                                    </div>

                                  </div>


                                  {/* =================================================
                                      CHILD EDIT
                                  ================================================= */}

                                  {isChildEditing && (
                                    <div
  className="
    space-y-5
    border-t border-gray-100
    bg-gray-50
    p-3
    sm:ml-12 sm:px-5 sm:pb-5 sm:pt-4
  "
>

                                      {/* NAME */}

                                      <div>
                                        <label
                                          className="
                                            mb-2
                                            block
                                            text-sm
                                            font-semibold
                                            text-gray-800
                                          "
                                        >
                                          Название
                                          подкатегории
                                        </label>

                                        <input
                                          value={
                                            editingName
                                          }
                                          onChange={(
                                            e
                                          ) =>
                                            setEditingName(
                                              e.target
                                                .value
                                            )
                                          }
                                          className="
                                            h-11
                                            w-full
                                            rounded-xl
                                            border
                                            border-gray-200
                                            bg-gray-50
                                            px-4
                                            outline-none
                                            focus:border-blue-500
                                            focus:bg-white
                                            focus:ring-4
                                            focus:ring-blue-500/10
                                          "
                                        />
                                      </div>


                                      {/* IMAGE */}

                                      <div>
                                        <label
                                          className="
                                            mb-2
                                            block
                                            text-sm
                                            font-semibold
                                            text-gray-800
                                          "
                                        >
                                          Изображение
                                          подкатегории
                                        </label>

                                        <input
                                          type="file"
                                          accept="image/*"
                                          onChange={
                                            handleEditImageChange
                                          }
                                          className="
                                            block
                                            w-full
                                            text-sm
                                          "
                                        />

                                        {editingPreview && (
                                          <img
                                            src={
                                              editingPreview
                                            }
                                            alt=""
                                            className="
                                              mt-3
                                              h-28
                                              w-48
                                              rounded-xl
                                              border
                                              border-gray-200
                                              object-cover
                                            "
                                          />
                                        )}
                                      </div>


                                      {/* SEO */}

                                      <SeoEditor
                                        value={
                                          editingSeoText
                                        }
                                        onChange={
                                          setEditingSeoText
                                        }
                                      />

                                    </div>
                                  )}

                                </div>
                              );
                            }
                          )}

                        </div>
                      )}

                  </div>
                );
              }
            )}

          </div>
        )}

      </section>

    </div>
  );
}
